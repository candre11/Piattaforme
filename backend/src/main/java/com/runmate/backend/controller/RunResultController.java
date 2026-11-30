package com.runmate.backend.controller;

import com.runmate.backend.entity.RunResult;
import com.runmate.backend.service.RunResultService;
import com.runmate.backend.security.AuthorizationService;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;

import java.util.List;

@RestController
@RequestMapping("/api/results")
public class RunResultController {

    private final RunResultService service;
    private final AuthorizationService authorizationService;

    public RunResultController(
            RunResultService service,
            AuthorizationService authorizationService) {

        this.service = service;
        this.authorizationService = authorizationService;
    }

    public record ResultRequest(
        Long runnerId,
        Double distance,
        Integer durationSeconds
    ) {}

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RunResult createResult(
            @RequestBody ResultRequest request,
            @AuthenticationPrincipal Jwt jwt) {

        authorizationService.verifyRunner(
            jwt, request.runnerId());

        return service.createResult(
            request.runnerId(),
            request.distance(),
            request.durationSeconds()
        );
    }

    @GetMapping("/runner/{runnerId}")
    public List<RunResult> getRunnerResults(
            @PathVariable Long runnerId) {

        return service.getRunnerResults(runnerId);
    }

    @GetMapping("/ranking/{type}")
    public List<RunResultService.RankingEntry> getRanking(
            @PathVariable String type) {

        return service.getRanking(type);
    }
}