# Form Builder

Bu proje artik uc parcadan olusur:

- `FormBuilder.Domain`: entity ve core model katmani
- `FormBuilder.Application`: use-case, contract ve abstraction katmani
- `FormBuilder.Infrastructure`: JSON repository ve auth implementasyonlari
- `FormBuilder.Api`: `.NET 9` ile yazilmis backend API
- `frontend`: public render istemcisi
- `admin-frontend`: admin form tasarim istemcisi

## Senaryo

- `.NET API` form semasinin sahibi olur.
- `admin-frontend` sadece login ve form tasarimi yapar, API'ye schema kaydeder.
- `frontend` form menusu, render ve kayit listesi icin API'den veri okur.
- Admin tarafinda formlar projelere baglanir; sol menuden once proje, sonra form secilir.
- Hem admin hem public tarafta kullanici girisi vardir.
- Proje gorunurlugu kullanici ve/veya grup yetkileri ile filtrelenir.
- Public tarafta kayit listesi ilk ekran olarak gelir; ustte `Yeni Ekle`, satir bazinda `Duzenle` aksiyonu vardir.
- Bu ayrim BPM eklendiginde admin tarafini konfigurasyon ve surec tasarim katmani olarak buyutmeyi kolaylastirir.

## API Katmanlari

- `FormBuilder.Domain`: entity modelleri
- `FormBuilder.Application`: contract, repository interface ve application service'ler
- `FormBuilder.Infrastructure`: JSON tabanli repository ve demo auth implementasyonu
- `FormBuilder.Api`: minimal API endpointleri ve dependency wiring

## API rotalari

- `POST /api/auth/login`: admin demo girisi
- `GET /api/admin/forms`: admin panel listeleme
- `POST /api/admin/forms`: yeni form kaydi
- `PUT /api/admin/forms/{id}`: form guncelleme
- `DELETE /api/admin/forms/{id}`: form silme
- `GET /api/admin/users`: user listesi
- `POST /api/admin/users`: user ekleme
- `GET /api/admin/groups`: user group listesi
- `POST /api/admin/groups`: user group ekleme
- `PUT /api/admin/groups/{id}`: group uye atama/guncelleme
- `GET /api/forms`: public menu icin form listesi
- `GET /api/forms/{slug}`: public render icin form semasi
- `GET /api/forms/{slug}/submissions`: forma ait kayitlar
- `POST /api/forms/{slug}/submissions`: yeni kayit ekleme

## Frontend rotalari

- Public app `http://localhost:5173/`: menu ve ilk form
- Public app `http://localhost:5173/forms/musteri-talep-formu`: public render ornegi
- Public app `http://localhost:5173/forms/ik-basvuru-formu`: ikinci ornek form
- Admin app `http://localhost:5174/`: login ve form builder

## Admin UI

- Material UI tabanli, soft renk paletli bir header ve drawer duzeni kullanilir.
- Sol drawer gorev bazli ilerler:
  `Projects`, `Users > User`, `Users > UserGroup`
- `Projects` ekraninda once proje listesi, sonra o projeye bagli formlar gorulur.
- Form tasarimi ayri bir ekran olarak acilir; metadata, yetki ve component duzenleme tek yerde toplanir.
- `User` ve `UserGroup` yonetimi ayri sayfalarda tutulur.
- Form kaydi API'ye proje bilgisi ile birlikte gonderilir.

## Backend komutlari

```powershell
$env:DOTNET_CLI_HOME="$PWD\\.dotnet-home"
$env:DOTNET_SKIP_FIRST_TIME_EXPERIENCE="1"
$env:APPDATA="$PWD\\.appdata"
$env:NUGET_PACKAGES="$PWD\\.nuget\\packages"
dotnet restore FormBuilder.Api\FormBuilder.Api.csproj --configfile .\NuGet.Config
dotnet run --project FormBuilder.Api\FormBuilder.Api.csproj
```

## Frontend komutlari

```powershell
cd .\frontend
npm.cmd install
npm.cmd run dev
```

```powershell
cd .\admin-frontend
npm.cmd install
npm.cmd run dev
```

Not: Her iki frontend projesine de Material UI eklendi. Bu nedenle degisikliklerden sonra `frontend` ve `admin-frontend` klasorlerinde bir kez `npm.cmd install` calistirmak gerekir.

## Sonraki adim

- JSON repository yerine `IFormDefinitionRepository` ve `IFormSubmissionRepository` icin EF Core implementasyonlari eklenebilir.
- BPM adiminda form submit sonrasi workflow baslatma, task atama ve durum takibi API katmaninda genisletilebilir.

## Demo giris

- `admin / 123456` : tum projeler
- `selin / 123456` : CRM projeleri
- `support / 123456` : CRM destek projeleri
- `murat / 123456` : IK projeleri

## Visual Studio ile admin-frontend calistirma

Visual Studio Vite projesini dogrudan .NET gibi `F5` ile calistirmayabilir. En pratik yol:

1. `View > Terminal` yerine kullanmak istemiyorsan `View > Other Windows > Task Runner Explorer` ac.
2. `admin-frontend/package.json` altindaki `dev` script'ini calistir.
3. Admin uygulamasi `http://localhost:5174` adresinde acilir.

Alternatif olarak `admin-frontend` klasorunu ayrica `Open Folder` ile acip `package.json` scriptlerinden `dev` komutunu baslatabilirsin.
