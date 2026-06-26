package com.gotoxkorea.meetingflow.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import java.time.LocalDate;
import java.time.OffsetDateTime;

@Entity
public class ActionItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private Meeting meeting;

    @Column(nullable = false, columnDefinition = "text")
    private String task;

    @Column(nullable = false)
    private String owner;

    private LocalDate dueDate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ActionItemPriority priority;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ActionItemStatus status;

    @Column(nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    @Column(nullable = false)
    private OffsetDateTime updatedAt;

    protected ActionItem() {
    }

    public ActionItem(String task, String owner, LocalDate dueDate, ActionItemPriority priority, ActionItemStatus status) {
        this.task = task;
        this.owner = owner;
        this.dueDate = dueDate;
        this.priority = priority;
        this.status = status;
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

    public Long getId() { return id; }
    public Meeting getMeeting() { return meeting; }
    public String getTask() { return task; }
    public String getOwner() { return owner; }
    public LocalDate getDueDate() { return dueDate; }
    public ActionItemPriority getPriority() { return priority; }
    public ActionItemStatus getStatus() { return status; }
    public OffsetDateTime getCreatedAt() { return createdAt; }
    public OffsetDateTime getUpdatedAt() { return updatedAt; }
    public void setMeeting(Meeting meeting) { this.meeting = meeting; }
}
