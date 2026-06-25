package com.gotoxkorea.meetingflow;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.core.io.ClassPathResource;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class MeetingFlowApiTest {
    @Autowired
    MockMvc mvc;

    @Autowired
    ObjectMapper objectMapper;

    @Test
    void createMeeting_shouldAnalyzeTranscriptAndSaveStructuredResult() throws Exception {
        long id = createMeeting();

        JsonNode meetings = objectMapper.readTree(mvc.perform(get("/api/meetings"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString());

        assertThat(meetings.findValuesAsText("id")).contains(String.valueOf(id));
        assertThat(meetings.findValuesAsText("summary")).anyMatch(summary -> !summary.isBlank());
    }

    @Test
    void getMeetingDetail_shouldReturnSummaryDecisionsAndActionItems() throws Exception {
        long id = createMeeting();
        JsonNode expected = expectedAnalysis();

        JsonNode detail = objectMapper.readTree(mvc.perform(get("/api/meetings/" + id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.followUpEmailDraft").exists())
                .andReturn().getResponse().getContentAsString());

        assertThat(detail.get("summary").asText()).contains(expected.get("summaryContains").asText());
        assertThat(detail.get("decisions").findValuesAsText("content")).containsExactlyElementsOf(textValues(expected.get("decisions")));
        assertThat(detail.get("actionItems").findValuesAsText("task")).containsExactlyElementsOf(expected.get("actionItems").findValuesAsText("task"));
        assertThat(detail.get("actionItems").findValuesAsText("owner")).contains("박지훈", "김민수", "이서연", "최유진");
    }

    private long createMeeting() throws Exception {
        String request = objectMapper.writeValueAsString(Map.of(
                "title", "VibeX 기반 AI 회의록 정리 서비스 MVP 개발 회의 (보완판)",
                "meetingDate", "2026-06-26",
                "participants", List.of("김민수", "이서연", "박지훈", "최유진"),
                "transcript", fixtureText("fixtures/vibex-mvp-meeting-transcript.txt")
        ));

        String body = mvc.perform(post("/api/meetings").contentType(MediaType.APPLICATION_JSON).content(request))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.summary").exists())
                .andExpect(jsonPath("$.decisions[0].content").value("AI 연동은 최종적으로 MockAiClient를 MVP에 사용하고 실제 연동은 후속 확장으로 미룬다."))
                .andExpect(jsonPath("$.actionItems[0].task").value("VibeX Integration Plan 섹션을 README에 정리"))
                .andReturn().getResponse().getContentAsString();

        return objectMapper.readTree(body).get("id").asLong();
    }

    private JsonNode expectedAnalysis() throws Exception {
        return objectMapper.readTree(fixtureText("fixtures/vibex-mvp-meeting-expected.json"));
    }

    private String fixtureText(String path) throws Exception {
        return new ClassPathResource(path).getContentAsString(StandardCharsets.UTF_8);
    }

    private List<String> textValues(JsonNode array) {
        List<String> values = new ArrayList<>();
        array.forEach(value -> values.add(value.asText()));
        return values;
    }

    @Test
    void returnsStructuredValidationAndNotFoundErrors() throws Exception {
        mvc.perform(post("/api/meetings").contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.title").exists());

        mvc.perform(get("/api/meetings/999999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Meeting not found: 999999"));
    }

    @Test
    void rejectsOversizedAndMalformedRequests() throws Exception {
        String oversizedTranscript = "가".repeat(20_001);
        String oversizedRequest = """
                {
                  "title": "VibeX 프로젝트 기획 회의",
                  "meetingDate": "2026-06-26",
                  "participants": ["김민수"],
                  "transcript": "%s"
                }
                """.formatted(oversizedTranscript);

        mvc.perform(post("/api/meetings").contentType(MediaType.APPLICATION_JSON).content(oversizedRequest))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.transcript").exists());

        String badDateRequest = """
                {
                  "title": "VibeX 프로젝트 기획 회의",
                  "meetingDate": "not-a-date",
                  "participants": ["김민수"],
                  "transcript": "VibeX 프론트와 Spring Boot 백엔드를 연결하기로 했다."
                }
                """;

        mvc.perform(post("/api/meetings").contentType(MediaType.APPLICATION_JSON).content(badDateRequest))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Malformed request body"));

        mvc.perform(get("/api/meetings/not-a-number"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Invalid request parameter"));
    }

}
