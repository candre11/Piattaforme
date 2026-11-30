package com.runmate.backend.controller;

import com.runmate.backend.entity.RunClub;
import com.runmate.backend.service.RunClubService;
import com.runmate.backend.security.AuthorizationService;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;

import java.util.List;

@RestController
@RequestMapping("/api/clubs")
public class RunClubController {

    private final RunClubService runClubService;
    private final AuthorizationService authorizationService;

    public RunClubController(
            RunClubService runClubService,
            AuthorizationService authorizationService) {

        this.runClubService = runClubService;
        this.authorizationService = authorizationService;
    }

    @GetMapping
    public List<RunClub> getAllClubs() {
        return runClubService.getAllClubs();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RunClub createClub(
            @RequestBody RunClub club,
            @RequestParam Long ownerId,
            @AuthenticationPrincipal Jwt jwt) {

        authorizationService.verifyRunner(jwt, ownerId);

        return runClubService.createClub(club, ownerId);
    }

    @GetMapping("/city/{city}")
    public List<RunClub> getClubsByCity(
            @PathVariable String city) {

        return runClubService.getClubsByCity(city);
    }

    @GetMapping("/owner/{ownerId}")
    public List<RunClub> getClubsByOwner(
            @PathVariable Long ownerId) {

        return runClubService.getClubsByOwner(ownerId);
    }
}