package com.runmate.backend.controller;

import com.runmate.backend.entity.RunEvent;
import com.runmate.backend.service.RunEventService;
import com.runmate.backend.security.AuthorizationService;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;

import java.util.List;

@RestController
@RequestMapping("/api/events")
public class RunEventController {

    private final RunEventService eventService;
    private final AuthorizationService authorizationService;

    public RunEventController(
            RunEventService eventService,
            AuthorizationService authorizationService) {

        this.eventService = eventService;
        this.authorizationService = authorizationService;
    }

    @GetMapping
    public List<RunEvent> getAllEvents() {
        return eventService.getAllEvents();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RunEvent createEvent(
            @RequestBody RunEvent event,
            @RequestParam Long clubId,
            @AuthenticationPrincipal Jwt jwt) {

        authorizationService.verifyClubOwner(jwt, clubId);

        return eventService.createEvent(event, clubId);
    }

    @GetMapping("/upcoming")
    public List<RunEvent> getUpcomingEvents() {
        return eventService.getUpcomingEvents();
    }

    @GetMapping("/club/{clubId}")
    public List<RunEvent> getEventsByClub(
            @PathVariable Long clubId) {

        return eventService.getEventsByClub(clubId);
    }

    @GetMapping("/city/{city}")
    public List<RunEvent> getEventsByCity(
            @PathVariable String city) {

        return eventService.getEventsByCity(city);
    }
}