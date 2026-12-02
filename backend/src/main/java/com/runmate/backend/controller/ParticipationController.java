package com.runmate.backend.controller;

import com.runmate.backend.entity.Participation;
import com.runmate.backend.service.ParticipationService;
import com.runmate.backend.security.AuthorizationService;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;

import java.util.List;

@RestController
@RequestMapping("/api/participations")
public class ParticipationController {

    private final ParticipationService participationService;
    private final AuthorizationService authorizationService;

    public ParticipationController(
            ParticipationService participationService,
            AuthorizationService authorizationService) {

        this.participationService = participationService;
        this.authorizationService = authorizationService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Participation joinEvent(
            @RequestParam Long runnerId,
            @RequestParam Long eventId,
            @AuthenticationPrincipal Jwt jwt) {

        authorizationService.verifyRunner(jwt, runnerId);

        return participationService.joinEvent(runnerId, eventId);
    }

    @DeleteMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void leaveEvent(
            @RequestParam Long runnerId,
            @RequestParam Long eventId,
            @AuthenticationPrincipal Jwt jwt) {

        authorizationService.verifyRunner(jwt, runnerId);

        participationService.leaveEvent(runnerId, eventId);
    }

    @GetMapping("/event/{eventId}")
    public List<Participation> getEventParticipants(
            @PathVariable Long eventId) {

        return participationService.getEventParticipants(eventId);
    }

    @GetMapping("/runner/{runnerId}")
    public List<Participation> getRunnerEvents(
            @PathVariable Long runnerId) {

        return participationService.getRunnerEvents(runnerId);
    }

    @GetMapping("/available/{eventId}")
    public long getAvailableSpots(
            @PathVariable Long eventId) {

        return participationService.getAvailableSpots(eventId);
    }
}