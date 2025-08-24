package com.twod.campaign.modules.campaignMetrics;

import com.twod.campaign.dto.CampaignMetricsDTO;
import com.twod.campaign.modules.google.report.GAMReportService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

import java.rmi.RemoteException;
import java.util.List;

@RestController
@RequestMapping("/report")
public class ReportController {

    @Autowired
    private CampaignMetricsService reportService;

    @Autowired
    private GAMReportService gAMReportService;

    private final String REPORTS_DIR = "./tmp/reports/";

    @GetMapping()
    public List<CampaignMetricsDTO> getReports() throws RemoteException {
        return reportService.list();
    }

    @GetMapping("/download/{campaignId}")
    public ResponseEntity<Resource> downloadRelatorio(@PathVariable long campaignId) throws IOException {
        String fileName = String.format("relatorio-campanha-%d.csv.gz", campaignId);
        Path filePath = Paths.get(REPORTS_DIR + fileName);

        if (!Files.exists(filePath)) {
            return ResponseEntity.notFound().build();
        }

        Resource resource;
        try {
            resource = new UrlResource(filePath.toUri());
        } catch (MalformedURLException e) {
            return ResponseEntity.internalServerError().build();
        }

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=" + fileName)
                .contentType(MediaType.parseMediaType("application/gzip"))
                .body(resource);
    }


}
