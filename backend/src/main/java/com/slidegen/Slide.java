package com.slidegen;
import jakarta.persistence.*;
import java.util.List;

@Entity @Table(name = "slides")
public class Slide {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id;
    @ManyToOne(optional = false) @JoinColumn(name = "presentation_id") Presentation presentation;
    @Column(name = "slide_order") int slideOrder;
    @Column(columnDefinition = "TEXT") String title;
    @Convert(converter = BulletsConverter.class) @Column(columnDefinition = "TEXT") List<String> bullets;
    @Column(name = "speaker_note", columnDefinition = "TEXT") String speakerNote;
    String layout;
}
