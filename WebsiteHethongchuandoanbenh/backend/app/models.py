from django.db import models

class Symptom(models.Model):
    name = models.CharField(max_length=255, unique=True)

    def __str__(self):
        return self.name

class Disease(models.Model):
    name = models.CharField(max_length=255, unique=True)
    description = models.TextField(blank=True, null=True)
    symptoms = models.ManyToManyField(Symptom, related_name='diseases', blank=True)

    def __str__(self):
        return self.name
