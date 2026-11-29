package br.edu.ifsul.pombocatch.dto;

import java.time.LocalDateTime;

public record PartidaResponse(
        Long id,
        LocalDateTime dataHora,
        Integer pontos,
        Integer erros,
        Double tempoTotal,
        Double precisao,
        Long jogadorId,
        String jogadorNome
) {
}