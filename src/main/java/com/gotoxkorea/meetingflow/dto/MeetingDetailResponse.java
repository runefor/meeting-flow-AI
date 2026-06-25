package com.gotoxkorea.meetingflow.dto;

import com.gotoxkorea.meetingflow.domain.ActionItemPriority;
import com.gotoxkorea.meetingflow.domain.ActionItemStatus;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;

public record MeetingDetailResponse(
        Long id,
        String title,
        LocalDate meetingDate,
        List<String> participants,
        String transcript,
        String summary,
        List<DecisionResponse> decisions,
        List<ActionItemResponse> actionItems,
        String followUpEmailDraft,
        OffsetDateTime createdAt,
        OffsetDateTime updatedAt
) {
    public record DecisionResponse(Long id, String content) {
    }

    public record ActionItemResponse(Long id, String task, String owner, LocalDate dueDate, ActionItemPriority priority, ActionItemStatus status) {
    }
}
