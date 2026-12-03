import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as nodemailer from 'nodemailer';
import { Report } from './entities/report.entity';
import { CreateReportDto } from './dto/create-report.dto';
import { StorageService } from '../storage/storage.service';
import 'multer';

@Injectable()
export class ReportsService {
  private transporter: nodemailer.Transporter;

  constructor(
    @InjectRepository(Report) private reportsRepository: Repository<Report>,
    private storageService: StorageService,
  ) {
    this.transporter = nodemailer.createTransport({
      host: process.env.MAIL_HOST,
      port: Number(process.env.MAIL_PORT) || 587,
      secure: Number(process.env.MAIL_PORT) === 465,
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
      },
    });
  }

  async create(createReportDto: CreateReportDto, photo: Express.Multer.File) {
    const photoUrl = await this.storageService.uploadFile(photo, 'reports');

    const report = this.reportsRepository.create({ ...createReportDto, photoUrl });
    await this.reportsRepository.save(report);

    const emailHtml = this.generateReportTemplate(createReportDto, photoUrl);

    try {
      await this.transporter.sendMail({
        from: `"AguaFix" <${process.env.MAIL_USER}>`,
        to: process.env.MAIL_USER, // llega a tu mismo correo configurado en .env
        subject: `Nuevo reporte de fuga (${createReportDto.severity}) - ${createReportDto.address}`,
        html: emailHtml,
      });
    } catch (error) {
      console.error('Error enviando correo:', error);
    }

    return report;
  }

  findAll() {
    return this.reportsRepository.find();
  }

  private generateReportTemplate(dto: CreateReportDto, photoUrl: string) {
    return `
      <h2>Nuevo Reporte de Fuga</h2>
      <ul>
        <li><strong>Dirección:</strong> ${dto.address}</li>
        <li><strong>Descripción:</strong> ${dto.description}</li>
        <li><strong>Severidad:</strong> ${dto.severity}</li>
        <li><strong>Teléfono:</strong> ${dto.phone}</li>
      </ul>
      <img src="${photoUrl}" style="max-width: 600px; border-radius: 8px;" />
    `;
  }
}