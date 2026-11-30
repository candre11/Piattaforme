package com.runmate.backend.dto;

public record AuthResponse(
    String token,
    Long runnerId,
    String name,
    String email
) {}