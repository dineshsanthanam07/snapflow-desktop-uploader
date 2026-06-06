function ProfilePage() {
  return (
    <div>
      <h1 className="text-3xl font-bold">Profile</h1>
      <p className="text-gray-400 mt-2">Photographer account</p>

      <div className="rounded-3xl bg-white/10 border border-white/10 p-6 mt-8">
        <h2 className="text-2xl font-bold">DK Photography</h2>
        <p className="text-gray-400 mt-2">+91 77085 80647</p>
        <p className="text-green-400 mt-4">
          https://get-your-memories.netlify.app/p/dk-photography
        </p>
      </div>
    </div>
  );
}

export default ProfilePage;