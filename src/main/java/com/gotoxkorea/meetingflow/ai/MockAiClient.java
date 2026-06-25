package com.gotoxkorea.meetingflow.ai;

import com.gotoxkorea.meetingflow.domain.ActionItemPriority;
import com.gotoxkorea.meetingflow.domain.ActionItemStatus;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Component;

@Component
public class MockAiClient implements AiClient {
    @Override
    public MeetingAnalysisResult analyze(MeetingAnalysisInput input) {
        String transcript = input.transcript();
        List<String> decisions = decisionsFrom(transcript);
        List<MeetingAnalysisResult.ActionItemDraft> actionItems = actionItemsFrom(transcript);
        String summary = summaryFrom(transcript);

        return new MeetingAnalysisResult(
                summary,
                decisions,
                actionItems,
                "안녕하세요. 오늘 회의에서 논의된 내용을 공유드립니다.\n\n요약: " + summary + "\n\n결정사항과 액션아이템은 MeetingFlow AI에 저장된 상세 화면에서 확인 부탁드립니다."
        );
    }

    private String summaryFrom(String transcript) {
        List<String> parts = new ArrayList<>();
        if (containsAll(transcript, "VibeX", "백엔드", "README")) {
            parts.add("VibeX 승인 지연으로 프론트엔드는 대기 상태이며 백엔드와 README 정리를 우선 진행한다.");
        }
        if (containsAll(transcript, "MockAiClient", "OpenAI")) {
            parts.add("AI 연동은 안정성 문제로 MockAiClient 사용으로 재확정되었고 실제 연동은 후속 확장으로 미뤄졌다.");
        }
        if (containsAll(transcript, "STT", "인증")) {
            parts.add("STT와 인증 기능은 MVP에서 제외되며, ActionItem 상태 변경 API는 일정 문제로 보류되었다.");
        }
        if (containsAll(transcript, "PostgreSQL", "Docker Compose")) {
            parts.add("PostgreSQL과 Docker Compose는 유지하고, 데모 시나리오는 회의 원문 입력 → 구조화 결과 생성 → DB 저장 → 재조회 흐름으로 확정되었다.");
        }
        return parts.isEmpty() ? "회의 원문을 기반으로 주요 결정사항과 액션 아이템을 구조화했다." : String.join(" ", parts);
    }

    private List<String> decisionsFrom(String transcript) {
        List<String> decisions = new ArrayList<>();
        if (containsAll(transcript, "MockAiClient", "OpenAI")) {
            decisions.add("AI 연동은 최종적으로 MockAiClient를 MVP에 사용하고 실제 연동은 후속 확장으로 미룬다.");
        }
        if (containsAll(transcript, "STT", "텍스트 입력")) {
            decisions.add("STT 기능은 MVP에서 제외하고 텍스트 입력만 지원한다.");
        }
        if (containsAll(transcript, "인증", "제외")) {
            decisions.add("인증 기능은 MVP에서 제외한다.");
        }
        if (containsAll(transcript, "ActionItem", "상태 변경 API", "보류")) {
            decisions.add("ActionItem 상태 변경 API 작업은 일정 문제로 보류한다.");
        }
        if (containsAll(transcript, "Swagger", "기본")) {
            decisions.add("Swagger는 고도화하지 않고 기본 API 확인 수준만 남긴다.");
        }
        if (containsAll(transcript, "VibeX", "Integration Plan", "README")) {
            decisions.add("VibeX 승인이 늦어질 경우를 대비해 README에 VibeX Integration Plan을 정리한다.");
        }
        if (containsAll(transcript, "curl", "HTTP 파일")) {
            decisions.add("README에 테스트용 curl 예시 또는 HTTP 파일을 포함한다.");
        }
        if (containsAll(transcript, "PostgreSQL", "Docker Compose")) {
            decisions.add("PostgreSQL과 Docker Compose는 그대로 유지한다.");
        }
        if (containsAll(transcript, "배포 스크립트", "보류")) {
            decisions.add("배포 스크립트 및 환경변수 정리 작업은 지원 마감 전까지 급하지 않다고 보고 보류한다.");
        }
        if (containsAll(transcript, "회의 원문 입력", "구조화 결과 생성", "DB 저장", "재조회")) {
            decisions.add("데모 시나리오는 '회의 원문 입력 → 구조화 결과 생성 → DB 저장 → 재조회' 흐름으로 확정한다.");
        }
        return decisions.isEmpty() ? List.of("회의 원문을 기반으로 MVP 백엔드 검증 흐름을 정리한다.") : decisions;
    }

    private List<MeetingAnalysisResult.ActionItemDraft> actionItemsFrom(String transcript) {
        List<MeetingAnalysisResult.ActionItemDraft> items = new ArrayList<>();
        if (containsAll(transcript, "박지훈", "Integration Plan", "이번 주 안")) {
            items.add(new MeetingAnalysisResult.ActionItemDraft("VibeX Integration Plan 섹션을 README에 정리", "박지훈", LocalDate.of(2026, 7, 3), ActionItemPriority.HIGH, ActionItemStatus.TODO));
        }
        if (containsAll(transcript, "최유진", "curl", "HTTP 파일")) {
            items.add(new MeetingAnalysisResult.ActionItemDraft("README에 테스트용 curl 예시 또는 HTTP 파일 추가", "최유진", null, ActionItemPriority.MEDIUM, ActionItemStatus.TODO));
        }
        if (containsAll(transcript, "김민수", "엔드포인트", "모레")) {
            items.add(new MeetingAnalysisResult.ActionItemDraft("전체 API 엔드포인트 목록을 README에 정리", "김민수", LocalDate.of(2026, 6, 28), ActionItemPriority.MEDIUM, ActionItemStatus.TODO));
        }
        if (containsAll(transcript, "이서연", "와이어프레임")) {
            items.add(new MeetingAnalysisResult.ActionItemDraft("VibeX 화면 와이어프레임 다듬기 및 승인 후 화면 구현 준비", "이서연", null, ActionItemPriority.LOW, ActionItemStatus.TODO));
        }
        if (containsAll(transcript, "최유진", "테스트 시나리오")) {
            items.add(new MeetingAnalysisResult.ActionItemDraft("데모 시나리오 테스트 케이스 작성", "최유진", null, ActionItemPriority.HIGH, ActionItemStatus.TODO));
        }
        if (containsAll(transcript, "김민수", "상태 변경 API")) {
            items.add(new MeetingAnalysisResult.ActionItemDraft("ActionItem 상태 변경 API 구현", "김민수", null, ActionItemPriority.LOW, ActionItemStatus.TODO));
        }
        if (containsAll(transcript, "로그 정리", "에러 핸들링")) {
            items.add(new MeetingAnalysisResult.ActionItemDraft("로그 정리 및 에러 핸들링 메시지 다듬기", "미정", null, ActionItemPriority.LOW, ActionItemStatus.TODO));
        }
        if (containsAll(transcript, "배포 스크립트", "환경변수")) {
            items.add(new MeetingAnalysisResult.ActionItemDraft("배포 스크립트 및 환경변수 정리", "미정", null, ActionItemPriority.LOW, ActionItemStatus.TODO));
        }
        return items.isEmpty() ? List.of(new MeetingAnalysisResult.ActionItemDraft("회의록 생성 결과 확인", "담당자", null, ActionItemPriority.MEDIUM, ActionItemStatus.TODO)) : items;
    }

    private boolean containsAll(String text, String... keywords) {
        for (String keyword : keywords) {
            if (!text.contains(keyword)) {
                return false;
            }
        }
        return true;
    }
}
