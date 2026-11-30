package com.runmate.backend.controller;

import com.runmate.backend.entity.Runner;
import com.runmate.backend.service.RunnerService;
import com.runmate.backend.security.AuthorizationService;
import com.runmate.backend.repository.RunnerRepository;

import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/runners")
public class RunnerController {

    private final RunnerService runnerService;
    private final RunnerRepository runnerRepository;
    private final AuthorizationService authorizationService;

    public RunnerController(
            RunnerService runnerService,
            RunnerRepository runnerRepository,
            AuthorizationService authorizationService) {

        this.runnerService = runnerService;
        this.runnerRepository = runnerRepository;
        this.authorizationService = authorizationService;
    }

    @GetMapping
    public List<Runner> getAllRunners() {
        return runnerService.getAllRunners();
    }

    @GetMapping("/city/{city}")
    public List<Runner> getRunnersByCity(
            @PathVariable String city) {

        return runnerService.getRunnersByCity(city);
    }

    @GetMapping("/me")
    public Runner getMyProfile(
            @AuthenticationPrincipal Jwt jwt) {

        Long runnerId =
            authorizationService.getCurrentRunnerId(jwt);

        return runnerRepository.findById(runnerId)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Runner not found"));
    }
}