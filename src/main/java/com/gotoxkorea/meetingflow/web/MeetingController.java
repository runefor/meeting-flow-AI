package com.gotoxkorea.meetingflow.web;

import com.gotoxkorea.meetingflow.dto.CreateMeetingRequest;
import com.gotoxkorea.meetingflow.dto.MeetingDetailResponse;
import com.gotoxkorea.meetingflow.dto.MeetingListResponse;
import com.gotoxkorea.meetingflow.service.MeetingService;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/meetings")
public class MeetingController {
    private final MeetingService meetingService;

    public MeetingController(MeetingService meetingService) {
        this.meetingService = meetingService;
    }

    @PostMapping
    ResponseEntity<MeetingDetailResponse> create(@Valid @RequestBody CreateMeetingRequest request) {
        MeetingDetailResponse response = meetingService.create(request);
        return ResponseEntity.created(URI.create("/api/meetings/" + response.id())).body(response);
    }

    @GetMapping
    List<MeetingListResponse> list() {
        return meetingService.list();
    }

    @GetMapping("/{id}")
    MeetingDetailResponse get(@PathVariable Long id) {
        return meetingService.get(id);
    }
}
