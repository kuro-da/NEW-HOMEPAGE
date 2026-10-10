param([string]$src,[string]$dst,[int]$maxW=1920,[int]$q=80)
Add-Type -AssemblyName PresentationCore
$fs=[IO.File]::OpenRead($src)
try{
$dec=[Windows.Media.Imaging.BitmapDecoder]::Create($fs,[Windows.Media.Imaging.BitmapCreateOptions]::PreservePixelFormat,[Windows.Media.Imaging.BitmapCacheOption]::OnLoad)
$fr=$dec.Frames[0]
$s=[Math]::Min(1.0,$maxW/$fr.PixelWidth)
$bmp=New-Object Windows.Media.Imaging.TransformedBitmap($fr,(New-Object Windows.Media.ScaleTransform($s,$s)))
$conv=New-Object Windows.Media.Imaging.FormatConvertedBitmap($bmp,[Windows.Media.PixelFormats]::Bgr24,$null,0)
$enc=New-Object Windows.Media.Imaging.JpegBitmapEncoder; $enc.QualityLevel=$q
$enc.Frames.Add([Windows.Media.Imaging.BitmapFrame]::Create($conv))
$out=[IO.File]::Create($dst); $enc.Save($out); $out.Close()
"$($fr.PixelWidth)x$($fr.PixelHeight) -> $((Get-Item $dst).Length)"
} finally {$fs.Close()}
