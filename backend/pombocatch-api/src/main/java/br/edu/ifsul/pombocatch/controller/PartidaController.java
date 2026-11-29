package br.edu.ifsul.pombocatch.controller;

import br.edu.ifsul.pombocatch.entity.Jogador;
import br.edu.ifsul.pombocatch.entity.Partida;
import br.edu.ifsul.pombocatch.repository.JogadorRepository;
import br.edu.ifsul.pombocatch.repository.PartidaRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/api")
@Transactional
public class PartidaController {
    private final PartidaRepository partidas;
    private final JogadorRepository jogadores;

    public PartidaController(PartidaRepository partidas, JogadorRepository jogadores) {
        this.partidas = partidas;
        this.jogadores = jogadores;
    }

    public record DadosPartida(Integer pontos, Integer erros, Double tempoTotal) {}

    public record Resultado(Long id, LocalDateTime dataHora, Integer pontos, Integer erros,
                            Double tempoTotal, Double precisao, Long jogadorId, String jogadorNome) {
        public Resultado(Partida partida) {
            this(partida.getId(), partida.getDataHora(), partida.getPontos(), partida.getErros(),
                    partida.getTempoTotal(), partida.getPrecisao(),
                    partida.getJogador().getId(), partida.getJogador().getNome());
        }
    }

    private Jogador buscarJogador(Long id) {
        Jogador jogador = jogadores.findById(id).orElse(null);
        if (jogador == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Jogador não encontrado.");
        }
        return jogador;
    }

    @PostMapping("/jogadores/{jogadorId}/partidas")
    @ResponseStatus(HttpStatus.CREATED)
    public Resultado registrar(@PathVariable Long jogadorId, @RequestBody DadosPartida dados) {
        Jogador jogador = buscarJogador(jogadorId);
        if (dados.pontos() == null || dados.pontos() != 10) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A partida deve possuir 10 pontos.");
        }
        if (dados.erros() == null || dados.erros() < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Quantidade de erros inválida.");
        }
        if (dados.tempoTotal() == null || !Double.isFinite(dados.tempoTotal()) || dados.tempoTotal() <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tempo de partida inválido.");
        }
        Partida partida = new Partida();
        partida.setJogador(jogador);
        partida.setPontos(dados.pontos());
        partida.setErros(dados.erros());
        partida.setTempoTotal(dados.tempoTotal());
        partida.setPrecisao(dados.pontos() * 100.0 / (dados.pontos() + (double) dados.erros()));
        return new Resultado(partidas.save(partida));
    }

    @GetMapping("/jogadores/{jogadorId}/partidas")
    public List<Resultado> historico(@PathVariable Long jogadorId) {
        buscarJogador(jogadorId);
        List<Resultado> resultados = new ArrayList<>();
        for (Partida partida : partidas.findByJogador_IdOrderByDataHoraDesc(jogadorId)) {
            resultados.add(new Resultado(partida));
        }
        return resultados;
    }

    @GetMapping("/ranking")
    public List<Resultado> ranking() {
        List<Resultado> ranking = new ArrayList<>();
        Set<Long> incluidos = new HashSet<>();
        for (Partida partida : partidas.findAllByOrderByPrecisaoDescTempoTotalAscIdAsc()) {
            if (incluidos.add(partida.getJogador().getId())) {
                ranking.add(new Resultado(partida));
            }
        }
        return ranking;
    }

    @GetMapping("/jogadores/{jogadorId}/partidas/exportar")
    public ResponseEntity<List<Resultado>> exportar(@PathVariable Long jogadorId) {
        return ResponseEntity.ok()
                .header("Content-Disposition", "attachment; filename=partidas.json")
                .body(historico(jogadorId));
    }
}
