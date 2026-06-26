package com.gotoxkorea.meetingflow.service;

import com.gotoxkorea.meetingflow.ai.AiClient;
import com.gotoxkorea.meetingflow.ai.MeetingAnalysisInput;
import com.gotoxkorea.meetingflow.ai.MeetingAnalysisResult;
import com.gotoxkorea.meetingflow.domain.ActionItem;
import com.gotoxkorea.meetingflow.domain.Decision;
import com.gotoxkorea.meetingflow.domain.Meeting;
import com.gotoxkorea.meetingflow.dto.CreateMeetingRequest;
import com.gotoxkorea.meetingflow.dto.MeetingDetailResponse;
import com.gotoxkorea.meetingflow.dto.MeetingListResponse;
import com.gotoxkorea.meetingflow.error.MeetingNotFoundException;
import com.gotoxkorea.meetingflow.repository.MeetingRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class MeetingService {
    private final MeetingRepository meetingRepository;
    private final AiClient aiClient;

    public MeetingService(MeetingRepository meetingRepository, AiClient aiClient) {
        this.meetingRepository = meetingRepository;
        this.aiClient = aiClient;
    }

    @Transactional
    public MeetingDetailResponse create(CreateMeetingRequest request) {
        MeetingAnalysisResult analysis = aiClient.analyze(new MeetingAnalysisInput(request.title(), request.meetingDate(), request.participants(), request.transcript()));
        Meeting meeting = new Meeting(request.title(), request.meetingDate(), request.participants(), request.transcript(), analysis.summary(), analysis.followUpEmailDraft());
        analysis.decisions().forEach(content -> meeting.addDecision(new Decision(content)));
        analysis.actionItems().forEach(item -> meeting.addActionItem(new ActionItem(item.task(), item.owner(), item.dueDate(), item.priority(), item.status())));
        return toDetail(meetingRepository.save(meeting));
    }

    public List<MeetingListResponse> list() {
        return meetingRepository.findAllByOrderByCreatedAtDesc().stream().map(this::toList).toList();
    }

    public MeetingDetailResponse get(Long id) {
        return toDetail(meetingRepository.findById(id).orElseThrow(() -> new MeetingNotFoundException(id)));
    }

    private MeetingListResponse toList(Meeting meeting) {
        return new MeetingListResponse(meeting.getId(), meeting.getTitle(), meeting.getMeetingDate(), List.copyOf(meeting.getParticipants()), meeting.getSummary(), meeting.getCreatedAt());
    }

    private MeetingDetailResponse toDetail(Meeting meeting) {
        return new MeetingDetailResponse(
                meeting.getId(),
                meeting.getTitle(),
                meeting.getMeetingDate(),
                List.copyOf(meeting.getParticipants()),
                meeting.getTranscript(),
                meeting.getSummary(),
                meeting.getDecisions().stream().map(decision -> new MeetingDetailResponse.DecisionResponse(decision.getId(), decision.getContent())).toList(),
                meeting.getActionItems().stream().map(item -> new MeetingDetailResponse.ActionItemResponse(item.getId(), item.getTask(), item.getOwner(), item.getDueDate(), item.getPriority(), item.getStatus())).toList(),
                meeting.getFollowUpEmailDraft(),
                meeting.getCreatedAt(),
                meeting.getUpdatedAt()
        );
    }
}

