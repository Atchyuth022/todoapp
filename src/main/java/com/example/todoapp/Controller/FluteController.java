package com.example.todoapp.Controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class FluteController {

    // The app itself is static (src/main/resources/static/flute). Redirecting to the file
    // keeps its relative links to scripts and styles working.
    @GetMapping({"/flute", "/flute/"})
    public String openFlute() {
        return "redirect:/flute/index.html";
    }
}
