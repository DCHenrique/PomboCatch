package br.edu.ifsul.pombocatch.dto;

import java.time.LocalDateTime;

public record JogadorResponse(
        Long id,
        String nome,
        String email,
        LocalDateTime dataCadastro
) {
}