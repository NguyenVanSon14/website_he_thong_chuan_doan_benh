from django.db import models

class Role(models.Model):
    id = models.AutoField(primary_key=True)
    name = models.CharField(max_length=50, unique=True)
    class Meta:
        db_table = "roles"
        managed = False

class User(models.Model):
    id = models.AutoField(primary_key=True)
    name = models.CharField(max_length=100)
    email = models.CharField(max_length=100, unique=True)
    password = models.CharField(max_length=255)
    role = models.ForeignKey(Role, models.DO_NOTHING, db_column="role_id")
    created_at = models.DateTimeField()
    class Meta:
        db_table = "users"
        managed = False

class Disease(models.Model):
    id = models.AutoField(primary_key=True)
    name = models.CharField(max_length=100)
    description = models.TextField(null=True, blank=True)
    aliases = models.CharField(max_length=255, null=True, blank=True)
    popularity = models.IntegerField(default=0)
    class Meta:
        db_table = "diseases"
        managed = False

class Symptom(models.Model):
    id = models.AutoField(primary_key=True)
    name = models.CharField(max_length=100)
    aliases = models.CharField(max_length=255, null=True, blank=True)
    popularity = models.IntegerField(default=0)
    class Meta:
        db_table = "symptoms"
        managed = False

class DiseaseSymptom(models.Model):
    id = models.AutoField(primary_key=True)
    disease = models.ForeignKey(Disease, models.DO_NOTHING, db_column="disease_id")
    symptom = models.ForeignKey(Symptom, models.DO_NOTHING, db_column="symptom_id")
    class Meta:
        db_table = "disease_symptoms"
        managed = False

class Prediction(models.Model):
    id = models.AutoField(primary_key=True)
    user = models.ForeignKey(User, models.DO_NOTHING, db_column="user_id")
    disease = models.ForeignKey(Disease, models.DO_NOTHING, db_column="disease_id")
    probability = models.FloatField()        # NOT NULL trong DB của bạn
    result = models.CharField(max_length=50, null=True, blank=True)
    predicted_at = models.DateTimeField()    # DB default CURRENT_TIMESTAMP
    class Meta:
        db_table = "predictions"
        managed = False
