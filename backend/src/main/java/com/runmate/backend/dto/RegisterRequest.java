package com.runmate.backend.dto;

import jakarta.validation.constraints.*;

public record RegisterRequest(

    @NotBlank
    @Size(max = 100)
    String name,

    @NotBlank
    @Email
    @Size(max = 255)
    String email,

    @NotBlank
    @Size(min = 8, max = 72)
    String password,

    @NotBlank
    @Size(max = 100)
    String city,

    @NotNull
    @Positive
    Integer averagePace,

    @NotNull
    @Positive
    Double preferredDistance,

    @NotBlank
    @Pattern(regexp = "BEGINNER|INTERMEDIATE|ADVANCED")
    String level

) {}