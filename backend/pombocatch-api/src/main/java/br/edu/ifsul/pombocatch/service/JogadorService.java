package br.edu.ifsul.pombocatch.service;

import br.edu.ifsul.pombocatch.dto.JogadorRequest;
import br.edu.ifsul.pombocatch.dto.JogadorResponse;
import br.edu.ifsul.pombocatch.exception.ConflitoException;
import br.edu.ifsul.pombocatch.exception.RecursoNaoEncontradoException;
import br.edu.ifsul.pombocatch.entity.Jogador;
import br.edu.ifsul.pombocatch.repository.JogadorRepository;
import br.edu.ifsul.pombocatch.repository.PartidaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class JogadorService {

    private final JogadorRepository jogadorRepository;
    private final PartidaRepository partidaRepository;

    public JogadorService(
            JogadorRepository jogadorRepository,
            PartidaRepository partidaRepository) {

        this.jogadorRepository = jogadorRepository;
        this.partidaRepository = partidaRepository;
    }

    public List<JogadorResponse> listarTodos() {
        return jogadorRepository.findAll()
                .stream()
                .map(this::converter)
                .toList();
    }

    public Jogador buscarPorId(Long id) {
        return jogadorRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException(
                        "Jogador não encontrado."
                ));
    }

    public JogadorResponse consultar(Long id) {
        return converter(buscarPorId(id));
    }

    public JogadorResponse cadastrar(JogadorRequest dados) {

        validarDados(dados);

        if (jogadorRepository.existsByEmail(dados.email())) {
            throw new ConflitoException(
                    "Já existe um jogador com este e-mail."
            );
        }

        Jogador jogador = new Jogador();
        jogador.setNome(dados.nome());
        jogador.setEmail(dados.email());

        return converter(jogadorRepository.save(jogador));
    }

    public JogadorResponse atualizar(Long id, JogadorRequest dados) {

        Jogador jogador = buscarPorId(id);

        validarDados(dados);

        jogadorRepository.findByEmail(dados.email())
                .ifPresent(jogadorExistente -> {
                    if (!jogadorExistente.getId().equals(id)) {
                        throw new ConflitoException(
                                "Este e-mail já está cadastrado."
                        );
                    }
                });

        jogador.setNome(dados.nome());
        jogador.setEmail(dados.email());

        return converter(jogadorRepository.save(jogador));
    }

    public void excluir(Long id) {

        Jogador jogador = buscarPorId(id);

        if (partidaRepository.existsByJogador_Id(id)) {
            throw new ConflitoException(
                    "Não é possível excluir um jogador que possui partidas."
            );
        }

        jogadorRepository.delete(jogador);
    }

    private void validarDados(JogadorRequest dados) {
        if (dados.nome() == null || dados.nome().isBlank()) {
            throw new IllegalArgumentException(
                    "O nome é obrigatório."
            );
        }

        if (dados.email() == null || dados.email().isBlank()) {
            throw new IllegalArgumentException(
                    "O e-mail é obrigatório."
            );
        }
    }

    private JogadorResponse converter(Jogador jogador) {
        return new JogadorResponse(
                jogador.getId(),
                jogador.getNome(),
                jogador.getEmail(),
                jogador.getDataCadastro()
        );
    }
}