package com.gotoxkorea.meetingflow.dto;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;

public record MeetingListResponse(
        Long id,
        String title,
        LocalDate meetingDate,
        List<String> participants,
        String summary,
        OffsetDateTime createdAt
) {
}
