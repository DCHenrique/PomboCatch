package br.edu.ifsul.pombocatch.controller;

import br.edu.ifsul.pombocatch.dto.JogadorRequest;
import br.edu.ifsul.pombocatch.dto.JogadorResponse;
import br.edu.ifsul.pombocatch.service.JogadorService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/jogadores")
public class JogadorController {

    private final JogadorService jogadorService;

    public JogadorController(JogadorService jogadorService) {
        this.jogadorService = jogadorService;
    }

    @GetMapping
    public List<JogadorResponse> listar() {
        return jogadorService.listarTodos();
    }

    @GetMapping("/{id}")
    public JogadorResponse buscar(@PathVariable Long id) {
        return jogadorService.consultar(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public JogadorResponse cadastrar(@RequestBody JogadorRequest dados) {
        return jogadorService.cadastrar(dados);
    }

    @PutMapping("/{id}")
    public JogadorResponse atualizar(
            @PathVariable Long id,
            @RequestBody JogadorRequest dados) {

        return jogadorService.atualizar(id, dados);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@PathVariable Long id) {
        jogadorService.excluir(id);
    }
}