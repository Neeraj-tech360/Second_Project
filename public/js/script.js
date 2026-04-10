(() => {
  'use strict'

  // Fetch all the forms we want to apply custom Bootstrap validation styles to
  const forms = document.querySelectorAll('.needs-validation')

  // Loop over them and prevent submission
  Array.from(forms).forEach(form => {
    form.addEventListener('submit', event => {
      if (!form.checkValidity()) {
        event.preventDefault()
        event.stopPropagation()
      }

      form.classList.add('was-validated')
    }, false)
  })

  // Handle Wishlist Toggle
  const heartBtns = document.querySelectorAll('.heart-icon-btn');
  heartBtns.forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      e.stopPropagation();
      const listingId = btn.getAttribute('data-id');
      const heartLayer = btn.querySelector('.fa-heart.position-relative');
      
      try {
        const response = await fetch(`/users/wishlists/${listingId}`, { method: 'POST' });
        
        // If the server redirects to login (because not logged in), follow it
        if (response.redirected) {
           window.location.href = response.url;
           return;
        }
        
        const data = await response.json();
        
        // Add pop animation micro-interaction
        btn.style.transform = 'scale(1.3)';
        setTimeout(() => btn.style.transform = 'scale(1)', 200);

        if (data.saved) {
           heartLayer.classList.remove('fa-regular', 'text-white');
           heartLayer.classList.add('fa-solid');
           heartLayer.style.color = 'var(--primary)';
           heartLayer.style.filter = '';
        } else {
           heartLayer.classList.remove('fa-solid');
           heartLayer.classList.add('fa-regular', 'text-white');
           heartLayer.style.color = '';
           heartLayer.style.filter = 'drop-shadow(0 0 2px rgba(0,0,0,0.5))';
        }
      } catch(err) {
        console.error("Error toggling wishlist", err);
      }
    });
  });

})()