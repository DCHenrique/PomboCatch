package br.edu.ifsul.pombocatch.repository;

import br.edu.ifsul.pombocatch.entity.Jogador;
import org.springframework.data.jpa.repository.JpaRepository;

public interface JogadorRepository extends JpaRepository<Jogador, Long> {
    Jogador findByEmail(String email);
}
