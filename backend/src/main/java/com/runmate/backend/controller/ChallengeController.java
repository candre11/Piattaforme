package com.runmate.backend.controller;

import com.runmate.backend.entity.Challenge;
import com.runmate.backend.service.ChallengeService;
import com.runmate.backend.security.AuthorizationService;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;

import java.util.List;

@RestController
@RequestMapping("/api/challenges")
public class ChallengeController {

    private final ChallengeService service;
    private final AuthorizationService authorizationService;

    public ChallengeController(
            ChallengeService service,
            AuthorizationService authorizationService) {

        this.service = service;
        this.authorizationService = authorizationService;
    }

    @GetMapping
    public List<Challenge> getAllChallenges() {
        return service.getAllChallenges();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Challenge createChallenge(
            @RequestBody Challenge challenge,
            @RequestParam Long clubId,
            @AuthenticationPrincipal Jwt jwt) {

        authorizationService.verifyClubOwner(jwt, clubId);

        return service.createChallenge(challenge, clubId);
    }

    @GetMapping("/active")
    public List<Challenge> getActiveChallenges() {
        return service.getActiveChallenges();
    }

    @GetMapping("/club/{clubId}")
    public List<Challenge> getChallengesByClub(
            @PathVariable Long clubId) {

        return service.getChallengesByClub(clubId);
    }
}