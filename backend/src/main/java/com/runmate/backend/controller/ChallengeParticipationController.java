package com.runmate.backend.controller;

import com.runmate.backend.entity.ChallengeParticipation;
import com.runmate.backend.service.ChallengeParticipationService;
import com.runmate.backend.security.AuthorizationService;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;

import java.util.List;

@RestController
@RequestMapping("/api/challenge-participations")
public class ChallengeParticipationController {

    private final ChallengeParticipationService service;
    private final AuthorizationService authorizationService;

    public ChallengeParticipationController(
            ChallengeParticipationService service,
            AuthorizationService authorizationService) {

        this.service = service;
        this.authorizationService = authorizationService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ChallengeParticipation joinChallenge(
            @RequestParam Long runnerId,
            @RequestParam Long challengeId,
            @AuthenticationPrincipal Jwt jwt) {

        authorizationService.verifyRunner(jwt, runnerId);

        return service.joinChallenge(runnerId, challengeId);
    }

    @GetMapping("/runner/{runnerId}")
    public List<ChallengeParticipation> getRunnerChallenges(
            @PathVariable Long runnerId) {

        return service.getRunnerChallenges(runnerId);
    }

    @GetMapping("/progress")
    public ChallengeParticipationService.ChallengeProgress
            getProgress(
                @RequestParam Long runnerId,
                @RequestParam Long challengeId) {

        return service.getProgress(runnerId, challengeId);
    }

    @GetMapping("/leaderboard/{challengeId}")
    public List<ChallengeParticipationService.ChallengeProgress>
            getLeaderboard(@PathVariable Long challengeId) {

        return service.getLeaderboard(challengeId);
    }
}