package com.gotoxkorea.meetingflow;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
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
    void createsListsAndReadsPersistedAnalysis() throws Exception {
        String request = """
                {
                  "title": "VibeX 프로젝트 기획 회의",
                  "meetingDate": "2026-06-26",
                  "participants": ["김민수", "이서연", "박지훈"],
                  "transcript": "VibeX 프론트와 Spring Boot 백엔드를 연결하고 Mock AI 분석 결과를 PostgreSQL에 저장하기로 했다."
                }
                """;

        String body = mvc.perform(post("/api/meetings").contentType(MediaType.APPLICATION_JSON).content(request))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.summary").exists())
                .andExpect(jsonPath("$.decisions[0].content").value("프론트엔드는 VibeX로 생성하고 Spring Boot 백엔드와 연동한다."))
                .andExpect(jsonPath("$.actionItems[0].priority").value("HIGH"))
                .andReturn().getResponse().getContentAsString();

        long id = objectMapper.readTree(body).get("id").asLong();

        mvc.perform(get("/api/meetings"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(id));

        JsonNode detail = objectMapper.readTree(mvc.perform(get("/api/meetings/" + id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.followUpEmailDraft").exists())
                .andReturn().getResponse().getContentAsString());

        assertThat(detail.get("decisions")).hasSize(2);
        assertThat(detail.get("actionItems")).hasSize(2);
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
}
