import type { Metadata } from "next";

import LinkParserDemo from "@/components/ui/LinkParserDemo";
import ProjectPage from "@/components/ui/ProjectPage";

export const metadata: Metadata = {
  title: "Link Parser API",
  description: "A Spring Boot API that reads a web page and reports its title, description, headings, missing alt text and word count.",
  alternates: { canonical: "/projects/lens/" },
};

const CODE = `package com.arpan.backend.service;

import com.arpan.backend.dto.AuditResponse;
import org.jsoup.nodes.Document;
import org.jsoup.nodes.Element;
import org.jsoup.select.Elements;
import org.springframework.stereotype.Component;

@Component
public class HtmlParser {

    public AuditResponse parse(Document document, int httpStatus, long responseTime) {

        String pageTitle = document.title();

        Element metaDescriptionElement =
                document.selectFirst("meta[name=description]");

        String metaDescription =
                metaDescriptionElement != null
                        ? metaDescriptionElement.attr("content")
                        : "";

        // Counting the total number of H1 tags
        int h1Count = document.select("h1").size();

        // Selecting all image tags
        Elements images = document.select("img");

        // Counter for images missing alt text
        int imagesMissingAlt = 0;

        // Loop through every image
        for (Element image : images) {

            // Count images with missing or empty alt attribute
            if (!image.hasAttr("alt") || image.attr("alt").isBlank()) {
                imagesMissingAlt++;
            }
        }

        // Extracting text and counting words
        int approximateWordCount = 0;
        String text = document.text().trim();

        if (!text.isEmpty()) {
            approximateWordCount = text.split("\\\\s+").length;
        }

        return new AuditResponse(
                httpStatus,
                responseTime,
                pageTitle,
                metaDescription,
                h1Count,
                imagesMissingAlt,
                approximateWordCount
        );
    }
}`;

export default function LensPage() {
  return (
    <ProjectPage
      title="Link Parser API"
      repo="https://github.com/arpanwave/link-parser-backend"
      glow="#ff8f52"
      code={CODE}
      fileName="HtmlParser.java"
      text="A Spring Boot service that fetches a web address and returns a quick SEO report: HTTP status, response time, page title, meta description, H1 count, images missing alt text and word count. This is the class that reads the HTML."
    >
      <LinkParserDemo />
    </ProjectPage>
  );
}
