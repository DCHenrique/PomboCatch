package br.edu.ifsul.pombocatch.dto;

public record PartidaRequest(
        Integer pontos,
        Integer erros,
        Double tempoTotal
) {
}