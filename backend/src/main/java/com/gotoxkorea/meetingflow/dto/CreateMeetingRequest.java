package com.gotoxkorea.meetingflow.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.List;

public record CreateMeetingRequest(
        @NotBlank @Size(max = 100) String title,
        @NotNull LocalDate meetingDate,
        @NotEmpty @Size(max = 50) List<@NotBlank @Size(max = 100) String> participants,
        @NotBlank @Size(min = 10, max = 20_000) String transcript
) {
}
