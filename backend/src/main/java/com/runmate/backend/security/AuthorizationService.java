package com.runmate.backend.security;

import com.runmate.backend.entity.RunClub;
import com.runmate.backend.repository.RunClubRepository;

import org.springframework.stereotype.Service;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthorizationService {

    private final RunClubRepository clubRepository;

    public AuthorizationService(
            RunClubRepository clubRepository) {

        this.clubRepository = clubRepository;
    }

    public Long getCurrentRunnerId(Jwt jwt) {
        return Long.valueOf(jwt.getSubject());
    }

    public void verifyRunner(Jwt jwt, Long runnerId) {

        Long authenticatedRunnerId = getCurrentRunnerId(jwt);

        if (!authenticatedRunnerId.equals(runnerId)) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "You cannot act on behalf of another runner"
            );
        }
    }

    public void verifyClubOwner(Jwt jwt, Long clubId) {

        RunClub club = clubRepository.findById(clubId)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Club not found"));

        verifyRunner(jwt, club.getOwner().getId());
    }
}