package br.edu.ifsul.pombocatch.controller;

import br.edu.ifsul.pombocatch.entity.Jogador;
import br.edu.ifsul.pombocatch.repository.JogadorRepository;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@RestController
@RequestMapping("/api/jogadores")
@Transactional
public class JogadorController {
    private final JogadorRepository jogadores;

    public JogadorController(JogadorRepository jogadores) {
        this.jogadores = jogadores;
    }

    public record DadosJogador(String nome, String email) {}

    @GetMapping
    public List<Jogador> listar() {
        return jogadores.findAll();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Jogador cadastrar(@RequestBody DadosJogador dados) {
        return salvar(new Jogador(), dados);
    }

    @PutMapping("/{id}")
    public Jogador atualizar(@PathVariable Long id, @RequestBody DadosJogador dados) {
        return salvar(buscar(id), dados);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@PathVariable Long id) {
        jogadores.delete(buscar(id));
    }

    private Jogador buscar(Long id) {
        Jogador jogador = jogadores.findById(id).orElse(null);
        if (jogador == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Jogador não encontrado.");
        }
        return jogador;
    }

    private Jogador salvar(Jogador jogador, DadosJogador dados) {
        if (dados.nome() == null || dados.nome().isBlank() || dados.nome().length() > 100) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Informe um nome com até 100 caracteres.");
        }
        if (dados.email() == null || dados.email().isBlank() || dados.email().length() > 150) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Informe um e-mail com até 150 caracteres.");
        }
        Jogador existente = jogadores.findByEmail(dados.email().trim());
        if (existente != null && !existente.getId().equals(jogador.getId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Já existe um jogador com este e-mail.");
        }
        jogador.setNome(dados.nome().trim());
        jogador.setEmail(dados.email().trim());
        return jogadores.save(jogador);
    }
}
