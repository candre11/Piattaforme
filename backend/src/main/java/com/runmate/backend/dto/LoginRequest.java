package com.runmate.backend.dto;

public record LoginRequest(
    String email,
    String password
) {}