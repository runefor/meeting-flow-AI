package com.gotoxkorea.meetingflow.ai;

import com.gotoxkorea.meetingflow.domain.ActionItemPriority;
import com.gotoxkorea.meetingflow.domain.ActionItemStatus;
import java.util.List;
import org.springframework.stereotype.Component;

@Component
public class MockAiClient implements AiClient {
    @Override
    public MeetingAnalysisResult analyze(MeetingAnalysisInput input) {
        String firstOwner = input.participants().isEmpty() ? "담당자" : input.participants().getFirst();
        String secondOwner = input.participants().size() > 1 ? input.participants().get(1) : firstOwner;
        String summary = input.title() + "에서 MVP 범위, 백엔드 API, AI 구조화, PostgreSQL 저장 흐름을 논의했다.";

        return new MeetingAnalysisResult(
                summary,
                List.of("프론트엔드는 VibeX로 생성하고 Spring Boot 백엔드와 연동한다.", "v0.1은 Mock AI와 PostgreSQL 저장 흐름 검증에 집중한다."),
                List.of(
                        new MeetingAnalysisResult.ActionItemDraft("회의록 생성 API 구현", firstOwner, input.meetingDate().plusDays(4), ActionItemPriority.HIGH, ActionItemStatus.TODO),
                        new MeetingAnalysisResult.ActionItemDraft("VibeX 프론트에서 상세 조회 화면 연결", secondOwner, input.meetingDate().plusDays(7), ActionItemPriority.MEDIUM, ActionItemStatus.TODO)
                ),
                "안녕하세요. 오늘 회의에서 논의된 내용을 공유드립니다.\n\n요약: " + summary + "\n\n결정사항과 액션아이템은 MeetingFlow AI에 저장된 상세 화면에서 확인 부탁드립니다."
        );
    }
}
