package com.twod.campaign.modules.meta.insight;

import com.twod.campaign.entity.InsightEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface InsightRepository extends JpaRepository<InsightEntity, Long> {}
