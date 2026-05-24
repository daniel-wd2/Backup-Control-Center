import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const existingJobs = await prisma.backupJob.count();
  if (existingJobs > 0) {
    return;
  }

  await prisma.backupJob.createMany({
    data: [
      {
        name: 'Backup documentos',
        description: 'Copia de seguridad de documentos ficticios del entorno de pruebas.',
        sourcePath: '/app/test-data/documentos',
        destinationPath: '/app/backups',
        enabled: true,
      },
      {
        name: 'Backup proyectos',
        description: 'Respaldo de proyectos demo usados en el portfolio.',
        sourcePath: '/app/test-data/proyectos',
        destinationPath: '/app/backups',
        enabled: true,
      },
      {
        name: 'Backup configuracion Docker',
        description: 'Archivos de configuracion de contenedores para pruebas.',
        sourcePath: '/app/test-data/docker-config',
        destinationPath: '/app/backups',
        enabled: true,
      },
      {
        name: 'Backup carpeta compartida',
        description: 'Datos compartidos ficticios entre equipos de soporte.',
        sourcePath: '/app/test-data/compartida',
        destinationPath: '/app/backups',
        enabled: false,
      },
      {
        name: 'Backup logs aplicacion',
        description: 'Logs simulados de una aplicacion interna.',
        sourcePath: '/app/test-data/logs',
        destinationPath: '/app/backups',
        enabled: true,
      },
    ],
  });
}

main()
  .catch(async (error) => {
    console.error('Seed error', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
