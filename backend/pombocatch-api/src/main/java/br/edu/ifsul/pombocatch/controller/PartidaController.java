package br.edu.ifsul.pombocatch.controller;

import br.edu.ifsul.pombocatch.dto.PartidaRequest;
import br.edu.ifsul.pombocatch.dto.PartidaResponse;
import br.edu.ifsul.pombocatch.service.PartidaService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import java.util.List;

@RestController
@RequestMapping("/api")
public class PartidaController {

    private final PartidaService partidaService;

    public PartidaController(PartidaService partidaService) {
        this.partidaService = partidaService;
    }

    @GetMapping("/partidas")
    public List<PartidaResponse> listar() {
        return partidaService.listarTodas();
    }

    @GetMapping("/jogadores/{jogadorId}/partidas")
    public List<PartidaResponse> listarPorJogador(
            @PathVariable Long jogadorId) {

        return partidaService.listarPorJogador(jogadorId);
    }

    @PostMapping("/jogadores/{jogadorId}/partidas")
    @ResponseStatus(HttpStatus.CREATED)
    public PartidaResponse registrar(
            @PathVariable Long jogadorId,
            @RequestBody PartidaRequest dados) {

        return partidaService.registrar(jogadorId, dados);
    }

    @GetMapping("/ranking")
    public List<PartidaResponse> ranking() {
        return partidaService.gerarRanking();
    }

    @GetMapping("/jogadores/{jogadorId}/partidas/exportar")
    public ResponseEntity<List<PartidaResponse>> exportar(
            @PathVariable Long jogadorId) {

        List<PartidaResponse> partidas =
                partidaService.listarPorJogador(jogadorId);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=partidas.json")
                .body(partidas);
    }
}