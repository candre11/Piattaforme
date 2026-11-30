package com.runmate.backend.dto;

public record RegisterRequest(
    String name,
    String email,
    String password,
    String city,
    Integer averagePace,
    Double preferredDistance,
    String level
) {}