package com.runmate.backend.service;

import com.runmate.backend.dto.*;
import com.runmate.backend.entity.Runner;
import com.runmate.backend.repository.RunnerRepository;
import com.runmate.backend.security.JwtService;

import org.springframework.stereotype.Service;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.dao.DataIntegrityViolationException;

import java.nio.charset.StandardCharsets;
import java.util.Locale;

@Service
public class AuthService {

    private final RunnerRepository runnerRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            RunnerRepository runnerRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {

        this.runnerRepository = runnerRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public AuthResponse register(RegisterRequest request) {

        if (request.name() == null ||
            request.name().isBlank()) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Name is required");
        }

        if (request.email() == null ||
            !request.email().matches(
                "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Invalid email");
        }

        if (request.password() == null ||
            request.password().length() < 8 ||
            request.password().getBytes(
                StandardCharsets.UTF_8).length > 72) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Invalid password length");
        }

        String email = request.email()
            .trim().toLowerCase(Locale.ROOT);

        if (runnerRepository.existsByEmail(email)) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT, "Email already registered");
        }

        Runner runner = new Runner();

        runner.setName(request.name());
        runner.setEmail(email);
        runner.setPassword(
            passwordEncoder.encode(request.password()));

        runner.setCity(request.city());
        runner.setAveragePace(request.averagePace());
        runner.setPreferredDistance(request.preferredDistance());
        runner.setLevel(request.level());

        try {
            runner = runnerRepository.saveAndFlush(runner);
        } catch (DataIntegrityViolationException e) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT, "Registration conflict");
        }

        return createAuthResponse(runner);
    }

    public AuthResponse login(LoginRequest request) {

        if (request.email() == null ||
            request.password() == null ||
            request.password().getBytes(
                StandardCharsets.UTF_8).length > 72) {

            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED, "Invalid credentials");
        }

        String email = request.email()
            .trim().toLowerCase(Locale.ROOT);

        Runner runner = runnerRepository.findByEmail(email)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.UNAUTHORIZED, "Invalid credentials"));

        if (runner.getPassword() == null ||
            !passwordEncoder.matches(
                request.password(), runner.getPassword())) {

            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED, "Invalid credentials");
        }

        return createAuthResponse(runner);
    }

    private AuthResponse createAuthResponse(Runner runner) {

        String token = jwtService.generateToken(runner);

        return new AuthResponse(
            token,
            runner.getId(),
            runner.getName(),
            runner.getEmail()
        );
    }
}