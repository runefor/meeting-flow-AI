package com.gotoxkorea.meetingflow.repository;

import com.gotoxkorea.meetingflow.domain.Meeting;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MeetingRepository extends JpaRepository<Meeting, Long> {
    List<Meeting> findAllByOrderByCreatedAtDesc();
}
