package com.gotoxkorea.meetingflow.domain;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;

import static jakarta.persistence.CascadeType.ALL;

@Entity
public class Meeting {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private LocalDate meetingDate;

    @ElementCollection
    @CollectionTable(name = "meeting_participants", joinColumns = @JoinColumn(name = "meeting_id"))
    @Column(name = "participant", nullable = false)
    private List<String> participants = new ArrayList<>();

    @Column(nullable = false, columnDefinition = "text")
    private String transcript;

    @Column(nullable = false, columnDefinition = "text")
    private String summary;

    @Column(nullable = false, columnDefinition = "text")
    private String followUpEmailDraft;

    @OrderBy("id ASC")
    @OneToMany(mappedBy = "meeting", cascade = ALL, orphanRemoval = true)
    private List<Decision> decisions = new ArrayList<>();

    @OrderBy("id ASC")
    @OneToMany(mappedBy = "meeting", cascade = ALL, orphanRemoval = true)
    private List<ActionItem> actionItems = new ArrayList<>();

    @Column(nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    @Column(nullable = false)
    private OffsetDateTime updatedAt;

    protected Meeting() {
    }

    public Meeting(String title, LocalDate meetingDate, List<String> participants, String transcript, String summary, String followUpEmailDraft) {
        this.title = title;
        this.meetingDate = meetingDate;
        this.participants.addAll(participants);
        this.transcript = transcript;
        this.summary = summary;
        this.followUpEmailDraft = followUpEmailDraft;
    }

    @PrePersist
    void prePersist() {
        createdAt = OffsetDateTime.now();
        updatedAt = createdAt;
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = OffsetDateTime.now();
    }

    public void addDecision(Decision decision) {
        decisions.add(decision);
        decision.setMeeting(this);
    }

    public void addActionItem(ActionItem actionItem) {
        actionItems.add(actionItem);
        actionItem.setMeeting(this);
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public LocalDate getMeetingDate() { return meetingDate; }
    public List<String> getParticipants() { return participants; }
    public String getTranscript() { return transcript; }
    public String getSummary() { return summary; }
    public String getFollowUpEmailDraft() { return followUpEmailDraft; }
    public List<Decision> getDecisions() { return decisions; }
    public List<ActionItem> getActionItems() { return actionItems; }
    public OffsetDateTime getCreatedAt() { return createdAt; }
    public OffsetDateTime getUpdatedAt() { return updatedAt; }
}
