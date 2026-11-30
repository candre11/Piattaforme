package com.runmate.backend.controller;

import com.runmate.backend.entity.ClubMembership;
import com.runmate.backend.service.ClubMembershipService;
import com.runmate.backend.security.AuthorizationService;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;

import java.util.List;

@RestController
@RequestMapping("/api/memberships")
public class ClubMembershipController {

    private final ClubMembershipService membershipService;
    private final AuthorizationService authorizationService;

    public ClubMembershipController(
            ClubMembershipService membershipService,
            AuthorizationService authorizationService) {

        this.membershipService = membershipService;
        this.authorizationService = authorizationService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ClubMembership joinClub(
            @RequestParam Long runnerId,
            @RequestParam Long clubId,
            @AuthenticationPrincipal Jwt jwt) {

        authorizationService.verifyRunner(jwt, runnerId);

        return membershipService.joinClub(runnerId, clubId);
    }

    @DeleteMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void leaveClub(
            @RequestParam Long runnerId,
            @RequestParam Long clubId,
            @AuthenticationPrincipal Jwt jwt) {

        authorizationService.verifyRunner(jwt, runnerId);

        membershipService.leaveClub(runnerId, clubId);
    }

    @GetMapping("/club/{clubId}")
    public List<ClubMembership> getClubMembers(
            @PathVariable Long clubId) {

        return membershipService.getClubMembers(clubId);
    }

    @GetMapping("/runner/{runnerId}")
    public List<ClubMembership> getRunnerMemberships(
            @PathVariable Long runnerId) {

        return membershipService.getRunnerMemberships(runnerId);
    }
}