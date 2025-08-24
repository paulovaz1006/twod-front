package com.twod.campaign.modules.meta.ads;

import com.twod.campaign.entity.AdsEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AdsRepository extends JpaRepository<AdsEntity, Long> {}
