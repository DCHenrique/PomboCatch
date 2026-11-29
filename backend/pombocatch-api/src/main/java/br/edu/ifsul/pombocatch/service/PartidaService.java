package br.edu.ifsul.pombocatch.service;

import br.edu.ifsul.pombocatch.dto.PartidaRequest;
import br.edu.ifsul.pombocatch.dto.PartidaResponse;
import br.edu.ifsul.pombocatch.entity.Jogador;
import br.edu.ifsul.pombocatch.entity.Partida;
import br.edu.ifsul.pombocatch.repository.PartidaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.Set;
import java.util.List;

@Service
@Transactional
public class PartidaService {

    private final PartidaRepository partidaRepository;
    private final JogadorService jogadorService;

    public PartidaService(
            PartidaRepository partidaRepository,
            JogadorService jogadorService) {

        this.partidaRepository = partidaRepository;
        this.jogadorService = jogadorService;
    }

    public PartidaResponse registrar(Long jogadorId, PartidaRequest dados) {

        Jogador jogador = jogadorService.buscarPorId(jogadorId);

        if (dados.pontos() == null || dados.pontos() != 10) {
            throw new IllegalArgumentException(
                    "A partida deve possuir 10 pontos."
            );
        }

        if (dados.erros() == null || dados.erros() < 0) {
            throw new IllegalArgumentException(
                    "Quantidade de erros inválida."
            );
        }

        if (dados.tempoTotal() == null
                || !Double.isFinite(dados.tempoTotal())
                || dados.tempoTotal() <= 0) {
            throw new IllegalArgumentException(
                    "Tempo de partida inválido."
            );
        }

        double precisao = dados.pontos() * 100.0 /
                (dados.pontos() + (double) dados.erros());

        Partida partida = new Partida();

        partida.setPontos(dados.pontos());
        partida.setErros(dados.erros());
        partida.setTempoTotal(dados.tempoTotal());
        partida.setPrecisao(precisao);
        partida.setJogador(jogador);

        return converter(partidaRepository.save(partida));
    }

    public List<PartidaResponse> listarTodas() {
        return partidaRepository.findAll()
                .stream()
                .map(this::converter)
                .toList();
    }

    public List<PartidaResponse> listarPorJogador(Long jogadorId) {

        jogadorService.buscarPorId(jogadorId);

        return partidaRepository
                .findByJogador_IdOrderByDataHoraDesc(jogadorId)
                .stream()
                .map(this::converter)
                .toList();
    }

    private PartidaResponse converter(Partida partida) {
        return new PartidaResponse(
                partida.getId(),
                partida.getDataHora(),
                partida.getPontos(),
                partida.getErros(),
                partida.getTempoTotal(),
                partida.getPrecisao(),
                partida.getJogador().getId(),
                partida.getJogador().getNome()
        );
    }

    public List<PartidaResponse> gerarRanking() {

        List<Partida> partidas =
                partidaRepository.findAllByOrderByPrecisaoDescTempoTotalAscIdAsc();

        List<PartidaResponse> ranking = new ArrayList<>();

        Set<Long> jogadoresIncluidos = new HashSet<>();

        for (Partida partida : partidas) {

            Long jogadorId = partida.getJogador().getId();

            if (jogadoresIncluidos.add(jogadorId)) {
                ranking.add(converter(partida));
            }
        }

        return ranking;
    }
}