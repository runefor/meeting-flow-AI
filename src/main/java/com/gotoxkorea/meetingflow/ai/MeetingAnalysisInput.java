package com.gotoxkorea.meetingflow.ai;

import java.time.LocalDate;
import java.util.List;

public record MeetingAnalysisInput(String title, LocalDate meetingDate, List<String> participants, String transcript) {
}
