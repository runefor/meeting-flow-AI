package com.gotoxkorea.meetingflow.ai;

import com.gotoxkorea.meetingflow.domain.ActionItemPriority;
import com.gotoxkorea.meetingflow.domain.ActionItemStatus;
import java.time.LocalDate;
import java.util.List;

public record MeetingAnalysisResult(
        String summary,
        List<String> decisions,
        List<ActionItemDraft> actionItems,
        String followUpEmailDraft
) {
    public record ActionItemDraft(
            String task,
            String owner,
            LocalDate dueDate,
            ActionItemPriority priority,
            ActionItemStatus status
    ) {
    }
}
