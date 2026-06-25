package com.gotoxkorea.meetingflow.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.List;

public record CreateMeetingRequest(
        @NotBlank String title,
        @NotNull LocalDate meetingDate,
        @NotEmpty List<@NotBlank String> participants,
        @NotBlank @Size(min = 10) String transcript
) {
}
