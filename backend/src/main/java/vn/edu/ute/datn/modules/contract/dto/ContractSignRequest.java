package vn.edu.ute.datn.modules.contract.dto;

import java.time.LocalDate;

public record ContractSignRequest(LocalDate signedDate, String note) { }
