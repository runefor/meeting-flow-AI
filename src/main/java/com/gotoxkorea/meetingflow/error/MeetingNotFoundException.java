package com.gotoxkorea.meetingflow.error;

public class MeetingNotFoundException extends RuntimeException {
    public MeetingNotFoundException(Long id) {
        super("Meeting not found: " + id);
    }
}
