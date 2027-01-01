package com.slidegen;
import jakarta.persistence.*;
import java.util.*;

@Entity @Table(name = "presentations")
public class Presentation {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id;
    @Column(name = "owner_id") Long ownerId;
    String title;
    @Column(columnDefinition = "TEXT") String topic;
    @Column(columnDefinition = "TEXT") String description;
    String audience;
    String tone;
    String language = "English";
    @Column(name = "template_id")
    String templateId;
    @Column(name = "slide_count") int slideCount;
    @OneToMany(mappedBy = "presentation", cascade = CascadeType.ALL, fetch = FetchType.EAGER)
    @OrderBy("slideOrder") List<Slide> slides = new ArrayList<>();
}
