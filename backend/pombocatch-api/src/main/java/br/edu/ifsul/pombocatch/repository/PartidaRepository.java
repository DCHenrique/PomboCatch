package br.edu.ifsul.pombocatch.repository;

import br.edu.ifsul.pombocatch.entity.Partida;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PartidaRepository extends JpaRepository<Partida, Long> {

    List<Partida> findByJogador_IdOrderByDataHoraDesc(Long jogadorId);
    List<Partida> findAllByOrderByPrecisaoDescTempoTotalAscIdAsc();

    boolean existsByJogador_Id(Long id);
}